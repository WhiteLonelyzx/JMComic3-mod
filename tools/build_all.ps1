
# JMComic3 v2.1.11 补丁构建流水线（ASCII 路径，apktool 在中文路径下会失败）
$ErrorActionPreference='Stop'
$NODE='C:\Users\yzx20\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
$JAVA='C:\Program Files\Microsoft\jdk-25.0.3.9-hotspot\bin\java.exe'
$APKTOOL='C:\Users\yzx20\.dsh\tools\apktool\apktool_2.11.1.jar'
$BT='C:\Users\yzx20\AppData\Local\Android\Sdk\build-tools\34.0.0'
$OUT='D:\jm3build\out'

& $NODE 'D:\jm3build\pipeline_final.js'   | Out-Null   # 结构补丁 + 繁简转换 + 翻译表
& $NODE 'D:\jm3build\vip_patch.js'        | Out-Null   # 本地 VIP 状态 + 去掉购买入口
& $NODE 'D:\jm3build\postfix.js'                       # index.html / res / service-worker
Copy-Item 'D:\jm3build\offline_simplified.html' 'D:\jm3build\patched\assets\public\offline.html' -Force
& $NODE 'D:\jm3build\verify3.js'

New-Item -ItemType Directory -Force -Path $OUT | Out-Null
& $JAVA -jar $APKTOOL b -f -o "$OUT\JMComic3_patched_unsigned.apk" 'D:\jm3build\patched'
if ($LASTEXITCODE -ne 0) { throw 'apktool build failed' }
& "$BT\zipalign.exe" -p -f 4 "$OUT\JMComic3_patched_unsigned.apk" "$OUT\JMComic3_patched_aligned.apk"
& "$BT\apksigner.bat" sign --ks 'D:\jm3build\debug.jks' --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out "$OUT\JMComic3_patched_signed.apk" "$OUT\JMComic3_patched_aligned.apk" 2>$null
Write-Output ("sign exit: " + $LASTEXITCODE)
Write-Output 'BUILD OK'
