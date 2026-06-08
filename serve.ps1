# =============================================================
# serve.ps1  —  추가 설치 없이 PowerShell만으로 도는 정적 파일 서버
# -------------------------------------------------------------
# Node/Python 이 없는 환경에서도 localhost 로 콘텐츠를 띄우기 위한 서버입니다.
# (getUserMedia 는 localhost 에서 동작하므로 카메라 테스트 가능)
#
# 실행:  powershell -ExecutionPolicy Bypass -File serve.ps1
# 접속:  http://localhost:8000/lessons/photo-face/
# 종료:  콘솔에서 Ctrl + C
# =============================================================
param([int]$Port = 8000)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$prefix = "http://localhost:$Port/"

$mime = @{
  ".html"="text/html; charset=utf-8"; ".css"="text/css; charset=utf-8";
  ".js"="text/javascript; charset=utf-8"; ".json"="application/json; charset=utf-8";
  ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".svg"="image/svg+xml";
  ".mp3"="audio/mpeg"; ".wav"="audio/wav"; ".ico"="image/x-icon"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Serving '$root'"
Write-Host "==> $prefix"
Write-Host "==> ${prefix}lessons/photo-face/"
Write-Host "Ctrl+C 로 종료"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    try {
      $rel = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
      if ($rel -eq "") { $rel = "index.html" }
      $path = Join-Path $root $rel
      if (Test-Path $path -PathType Container) { $path = Join-Path $path "index.html" }

      if (Test-Path $path -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($path).ToLower()
        if ($mime.ContainsKey($ext)) { $res.ContentType = $mime[$ext] }
        $bytes = [System.IO.File]::ReadAllBytes($path)
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $res.StatusCode = 404
        $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $rel")
        $res.OutputStream.Write($msg, 0, $msg.Length)
      }
    } catch {
      $res.StatusCode = 500
    } finally {
      $res.OutputStream.Close()
    }
  }
} finally {
  $listener.Stop()
}
