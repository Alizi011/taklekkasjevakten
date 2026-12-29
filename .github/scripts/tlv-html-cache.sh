#!/usr/bin/env bash
set -euo pipefail
umask 077
root=/webroots/www
backup="$HOME/tlv-github-backups"
lock="$HOME/tlv-github-release.lock"
[[ "${TLV_ENABLE_LIVE:-}" == yes && "${TLV_FUNCTIONAL_TEST_OK:-}" == yes ]]
[[ "$2" =~ ^[0-9]+-[0-9]+$ ]]
mkdir "$lock"
tmp=''
cleanup() {
  if [[ -n "$tmp" ]]; then rm -f "$tmp"; fi
  rmdir "$lock"
}
trap cleanup EXIT
file=$root/.htaccess
[[ -f "$file" && ! -L "$file" && -s "$file" && ! -L "$backup" && -d "$backup" ]]
saved=$backup/tlv-html-$2
case "$1" in
  apply)
    grep -Fq 'assets/index-B9yXYYm7.js' "$root/index.html"
    grep -Fq 'admin_pdf_checklist.php' "$root/assets/index-B9yXYYm7.js"
    if grep -Fq '# BEGIN TLV HTML CACHE' "$file"; then echo CACHE_ALREADY_SET; exit 1; fi
    mkdir "$saved"
    cp -p "$file" "$saved/original"
    cp -p "$file" "$saved/candidate"
    cat >>"$saved/candidate" <<'RULES'

# BEGIN TLV HTML CACHE
<Files "index.html">
  Header unset Cache-Control
  Header always set Cache-Control "no-cache, no-store, must-revalidate"
</Files>
# END TLV HTML CACHE
RULES
    from=original
    to=candidate
    ;;
  restore)
    from=candidate
    to=original
    ;;
  *) exit 2;;
esac
tmp=$(mktemp "$root/.htaccess-tlv-XXXXXXXX")
cp -p "$saved/$to" "$tmp"
cmp -s "$tmp" "$saved/$to"
cmp -s "$file" "$saved/$from"
mv -f "$tmp" "$file"
tmp=''
echo "CACHE_$1 $2"
