#!/bin/bash
# Monta e assina o APK. Precisa de tools/ e da chave em chave/.
set -e; cd "$(dirname "$0")"; T=tools; A2=$T/a2/prebuilt/linux/aapt2_64; rm -rf out; mkdir -p out/c out/d; chmod +x $A2
$A2 compile --dir res -o out/res.zip; $A2 link -o out/app.apk -I $T/android.jar --manifest AndroidManifest.xml --java out/gen out/res.zip
javac -nowarn --release 8 -classpath $T/android.jar -d out/c src/br/rubrum/finance/*.java 2>&1 | grep -v "warning\|^Note" || true
java -cp $T/jadx/lib/jadx-1.5.1-all.jar com.android.tools.r8.D8 --release --min-api 23 --lib $T/android.jar --output out/d out/c/br/rubrum/finance/*.class
(cd out/d && zip -q ../app.apk classes.dex); . chave/senha.txt
java -jar $T/signer.jar -a out/app.apk --ks chave/rubrum-finance.jks --ksAlias rubrum --ksPass "$SENHA" --ksKeyPass "$SENHA" -o out/s | grep -iE "verif|SHA256|error|fail"
cp out/s/*.apk rubrum-finance.apk; ls -la rubrum-finance.apk; $A2 dump badging rubrum-finance.apk | grep -E "package|label=|sdk|launchable|icon-640"
