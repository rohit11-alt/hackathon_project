# SatyaCheck WhatsApp Bot + Cloudflare Tunnel Launcher
$BotDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting SatyaCheck WhatsApp Bot (port 3001)..." -ForegroundColor Cyan
Start-Process cmd.exe -ArgumentList "/k title SatyaCheck-WhatsApp-Bot && cd /d `"$BotDir`" && node index.js"

Start-Sleep -Seconds 2

Write-Host "Starting Cloudflare Tunnel to http://127.0.0.1:3001 ..." -ForegroundColor Green
Write-Host "Copy the https://*.trycloudflare.com URL shown in the tunnel window + '/webhook' into Twilio Console." -ForegroundColor Yellow
Start-Process cmd.exe -ArgumentList "/k title SatyaCheck-Tunnel && cd /d `"$BotDir`" && cloudflared.exe tunnel --url http://127.0.0.1:3001"
