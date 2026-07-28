#!/usr/bin/env bash
# Prueba de aislamiento API (ejecutar contra producción o local).
set -euo pipefail

BASE="${1:-https://presupuesto.manizalescomparte.com}"
JAR1=$(mktemp)
JAR2=$(mktemp)
EMAIL1="iso1_$(date +%s)@example.com"
EMAIL2="iso2_$(date +%s)@example.com"

cleanup() { rm -f "$JAR1" "$JAR2" /tmp/reg1.json /tmp/reg2.json /tmp/post1.json; }
trap cleanup EXIT

register() {
  local jar=$1 email=$2 name=$3
  printf '{"action":"register","name":"%s","email":"%s","password":"testpass123"}' "$name" "$email" > /tmp/reg1.json
  curl -s -c "$jar" -b "$jar" -X POST -H "Content-Type: application/json" --data-binary @/tmp/reg1.json "$BASE/api/auth.php"
}

get_state() {
  curl -s -c "$1" -b "$1" "$BASE/api/state.php"
}

post_state() {
  printf '%s' '{"state":"{\"overrides\":{\"0|Julio\":999},\"priceOverrides\":{},\"real\":{},\"realIngresosOverride\":{},\"sales\":{},\"unitReal\":{},\"unitSales\":{},\"kpis\":{},\"vendedores\":[]}"}' > /tmp/post1.json
  curl -s -c "$1" -b "$1" -X POST -H "Content-Type: application/json" --data-binary @/tmp/post1.json "$BASE/api/state.php"
}

echo "== Register user A =="
register "$JAR1" "$EMAIL1" "User A"
echo
echo "== State A (expect null) =="
S1=$(get_state "$JAR1")
echo "$S1"
echo "== Register user B =="
register "$JAR2" "$EMAIL2" "User B"
echo
echo "== State B (expect null) =="
S2=$(get_state "$JAR2")
echo "$S2"
echo "== POST state A =="
post_state "$JAR1"
echo
echo "== State A (expect 999) =="
get_state "$JAR1"
echo
echo "== State B (must stay null) =="
S3=$(get_state "$JAR2")
echo "$S3"

if echo "$S2" | grep -q '"state":null' && echo "$S3" | grep -q '"state":null'; then
  echo "PASS: aislamiento OK"
else
  echo "FAIL: usuario B ve datos de A"
  exit 1
fi
