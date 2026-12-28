# Build ulang lalu jalankan di port 3073
Set-Location "E:\PROJEK\Portofoliohrdworking\ORDER 73\Portofolio"; $env:PATH = "C:\Program Files\nodejs;$env:PATH"
& node node_modules\typescript\bin\tsc --noEmit -p .; "tsc $LASTEXITCODE"; if ($LASTEXITCODE) { exit 1 }
& node node_modules\next\dist\bin\next build | Out-Null; "build $LASTEXITCODE"
