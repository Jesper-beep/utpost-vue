#!/usr/bin/env bash
# skapa-funktion.sh - bildfunktionen i Azure Functions (M7)
#
# Skapar ett lagringskonto och en Function App med Flex Consumption-planen i den angivna resursgruppen.
# Lägger upp koden från functions/ en första gång och kopplar funktionen till stagingmiljön.
# Skriver ut adress och nyckel.
#
# Skriptet körs en gång per team, av en människa.
# Därefter publicerar pipelinen (jobbet Deploy till Azure Functions i ci.yml).
#
# Användning (samma REPO, RG och APP som för identitet.sh):
#   az login
#   REPO=<ägare>/<repo> RG=<resursgrupp> ./infra/azure/skapa-funktion.sh
#
# Kräver:
#   - az inloggad, och att resursgruppen redan finns
#   - rätten att skapa resurser i resursgruppen (Contributor räcker)
#   - node, npm och zip
#
# Valfria variabler:
#   APP (stagingappen, som i de andra skripten), FUNCTION_APP, LOC, STORAGE_ACCOUNT,
#   INSTANCE_MEMORY, MAX_INSTANCES, HTTP_CONCURRENCY, NODE_VERSION, GH_ENV
#
# Resursgruppen ska vara samma som för skapa-staging.sh och identitet.sh.
# Pipelinens identitet får bara ändra den resursgruppen, så funktionen måste ligga där.
#
# Skriptet ändrar bara resursgruppen.
# Det sätter inga always ready-instanser, så funktionen skalar till noll.
# Första anropet efter en paus är därför en kallstart.
set -euo pipefail

: "${REPO:?Sätt REPO=<ägare>/<repo>}"
: "${RG:?Sätt RG=<resursgruppen>}"
APP="${APP:-utpost-staging}"
REPO_NAME="${REPO##*/}"
FUNCTION_APP="${FUNCTION_APP:-$(echo "${REPO_NAME}" | tr '[:upper:]' '[:lower:]')-fn}"
LOC="${LOC:-swedencentral}"
INSTANCE_MEMORY="${INSTANCE_MEMORY:-2048}"
MAX_INSTANCES="${MAX_INSTANCES:-10}"
HTTP_CONCURRENCY="${HTTP_CONCURRENCY:-1}"
NODE_VERSION="${NODE_VERSION:-24}"
GH_ENV="${GH_ENV:-azure-staging}"
FUNCTIONS_DIR="$(cd "$(dirname "$0")/../../functions" && pwd)"

SUB="$(az account show --query id --output tsv)"
STORAGE_ACCOUNT="${STORAGE_ACCOUNT:-sa$(echo -n "${SUB}${RG}${FUNCTION_APP}" | shasum | cut -c1-12)}"

TOTAL_STEPS=7
STEP_NUMBER=0

start_step() {
  STEP_NUMBER=$((STEP_NUMBER + 1))
  echo "[${STEP_NUMBER}/${TOTAL_STEPS}] $1"
}

ensure_provider() {
  local namespace="$1"
  local state
  state="$(az provider show --namespace "${namespace}" --query registrationState --output tsv)"
  if [ "${state}" != "Registered" ]; then
    echo "   registrerar leverantören ${namespace}"
    az provider register --namespace "${namespace}" --wait
  fi
}

check_node_version() {
  local versions
  if ! versions="$(az functionapp list-flexconsumption-runtimes \
    --location "${LOC}" \
    --runtime node \
    --query "[].version" \
    --output tsv 2>/dev/null)"; then
    echo "   kunde inte läsa vilka Node-versioner ${LOC} stödjer, fortsätter"
    return
  fi
  if ! echo "${versions}" | grep -qx "${NODE_VERSION}"; then
    echo "FEL: Node ${NODE_VERSION} finns inte för Flex konsumtionsplan (consumption plan) i ${LOC}." >&2
    echo "     Stöds: $(echo "${versions}" | tr '\n' ' ')" >&2
    echo "     Välj en annan med NODE_VERSION=<version>." >&2
    exit 1
  fi
  echo "   klart"
}

build_package() {
  local package_dir="$1"

  echo "   bygger functions/ (npm ci och npm run build)"
  npm --prefix "${FUNCTIONS_DIR}" ci
  npm --prefix "${FUNCTIONS_DIR}" run build

  echo "   paketerar för Linux, så att sharp får rätt binärer"
  cp "${FUNCTIONS_DIR}/package.json" "${FUNCTIONS_DIR}/package-lock.json" \
    "${FUNCTIONS_DIR}/host.json" "${package_dir}/"
  cp -R "${FUNCTIONS_DIR}/dist" "${package_dir}/dist"
  (cd "${package_dir}" && npm ci --omit=dev --os=linux --cpu=x64 --libc=glibc)
  (cd "${package_dir}" && zip -qr ../functions.zip .)
}

read_function_key() {
  local key
  for attempt in 1 2 3 4 5 6 7 8 9 10 11 12; do
    key="$(az functionapp keys list \
      --name "${FUNCTION_APP}" \
      --resource-group "${RG}" \
      --query functionKeys.default \
      --output tsv 2>/dev/null || true)"
    if [ -n "${key}" ] && [ "${key}" != "None" ]; then
      echo "${key}"
      return
    fi
    echo "   nyckeln finns inte än, väntar 10 s (försök ${attempt}/12)" >&2
    sleep 10
  done
  echo "FEL: hittade ingen funktionsnyckel. Kör om skriptet om en stund." >&2
  exit 1
}

read_function_url() {
  local host_name
  host_name="$(az resource show \
    --name "${FUNCTION_APP}" \
    --resource-group "${RG}" \
    --resource-type Microsoft.Web/sites \
    --query properties.defaultHostName \
    --output tsv)"
  if [ -z "${host_name}" ]; then
    echo "FEL: hittade ingen adress för ${FUNCTION_APP}." >&2
    exit 1
  fi
  echo "https://${host_name}/api/process-image"
}

ensure_resource_group() {
  ensure_provider Microsoft.Web
  ensure_provider Microsoft.Storage
  az group show --name "${RG}" --output none
  echo "   klart"
}

ensure_storage_account() {
  if az storage account show --name "${STORAGE_ACCOUNT}" --resource-group "${RG}" --output none 2>/dev/null; then
    echo "   ${STORAGE_ACCOUNT} finns redan"
  else
    az storage account create \
      --name "${STORAGE_ACCOUNT}" \
      --resource-group "${RG}" \
      --location "${LOC}" \
      --sku Standard_LRS \
      --kind StorageV2 \
      --allow-blob-public-access false \
      --min-tls-version TLS1_2 \
      --output none
    echo "   skapade ${STORAGE_ACCOUNT}"
  fi
}

ensure_function_app() {
  if az functionapp show --name "${FUNCTION_APP}" --resource-group "${RG}" --output none 2>/dev/null; then
    echo "   ${FUNCTION_APP} finns redan"
  else
    az functionapp create \
      --name "${FUNCTION_APP}" \
      --resource-group "${RG}" \
      --storage-account "${STORAGE_ACCOUNT}" \
      --flexconsumption-location "${LOC}" \
      --runtime node \
      --runtime-version "${NODE_VERSION}" \
      --instance-memory "${INSTANCE_MEMORY}" \
      --maximum-instance-count "${MAX_INSTANCES}" \
      --output none
    echo "   skapade ${FUNCTION_APP}"
  fi
}

set_http_concurrency() {
  az functionapp scale config set \
    --name "${FUNCTION_APP}" \
    --resource-group "${RG}" \
    --trigger-type http \
    --trigger-settings "perInstanceConcurrency=${HTTP_CONCURRENCY}" \
    --output none
  echo "   klart"
}

upload_code() {
  local work_dir
  work_dir="$(mktemp -d)"
  mkdir "${work_dir}/package"
  build_package "${work_dir}/package"

  echo "   laddar upp koden"
  az functionapp deployment source config-zip \
    --name "${FUNCTION_APP}" \
    --resource-group "${RG}" \
    --src "${work_dir}/functions.zip" \
    --output none
  rm -rf "${work_dir}"
  echo "   klart"
}

connect_staging() {
  local function_url="$1"
  local function_key="$2"

  if ! az containerapp show --name "${APP}" --resource-group "${RG}" --output none 2>/dev/null; then
    echo "   hittar ingen stagingapp som heter ${APP} i ${RG}, hoppar över kopplingen"
    return
  fi

  az containerapp secret set \
    --name "${APP}" \
    --resource-group "${RG}" \
    --secrets "image-function-key=${function_key}" \
    --output none
  az containerapp update \
    --name "${APP}" \
    --resource-group "${RG}" \
    --container-name api \
    --set-env-vars \
      "IMAGE_FUNCTION_URL=${function_url}" \
      "IMAGE_FUNCTION_KEY=secretref:image-function-key" \
    --revision-suffix "fn-$(date +%H%M%S)" \
    --output none
  echo "   nyckeln ligger som secret och adressen som variabel"
}

print_summary() {
  local function_url="$1"
  local function_key="$2"

  cat <<EOF

Klart.

Adress:
  ${function_url}

Nyckel (visas bara här, dela den inte och skriv den inte i någon fil i repot):
  ${function_key}

Kontroll (första anropet efter en paus är en kallstart):
  curl -s -X POST -H 'x-functions-key: <nyckeln>' -H 'Content-Type: image/jpeg' \\
    --data-binary @<bild.jpg> ${function_url}

Till pipelinen (steg 5):
  gh variable set AZURE_FUNCTION_APP --env ${GH_ENV} --repo ${REPO} --body ${FUNCTION_APP}
EOF
}

main() {
  local function_key
  local function_url

  start_step "leverantörer och resursgrupp ${RG}"
  ensure_resource_group

  start_step "kontroll av Node ${NODE_VERSION} i ${LOC}"
  check_node_version

  start_step "lagringskonto ${STORAGE_ACCOUNT}"
  ensure_storage_account

  start_step "function-app ${FUNCTION_APP} på Flex konsumtionsplan (consumption plan), Node ${NODE_VERSION}, ${INSTANCE_MEMORY} MB"
  ensure_function_app

  start_step "ett anrop i taget per instans (HTTP_CONCURRENCY=${HTTP_CONCURRENCY})"
  set_http_concurrency

  start_step "bygger och laddar upp koden"
  upload_code

  function_key="$(read_function_key)"
  function_url="$(read_function_url)"

  start_step "kopplar funktionen till ${APP}"
  connect_staging "${function_url}" "${function_key}"

  print_summary "${function_url}" "${function_key}"
}

main
