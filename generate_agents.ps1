$outputFile = "D:\TOMS\agents.md"
New-Item -Path $outputFile -ItemType File -Force | Out-Null

$files = Get-ChildItem -Path "D:\TOMS" -File -Recurse | Where-Object { 
    $_.FullName -notmatch '\\node_modules\\' -and 
    $_.FullName -notmatch '\\\.git\\' -and 
    $_.FullName -notmatch '\\dist\\' -and 
    $_.Name -ne 'agents.md' -and
    $_.Name -ne 'generate_agents.ps1'
}

foreach ($file in $files) {
    $header = @"

================================================================================
File: $($file.FullName)
================================================================================

"@
    Add-Content -Path $outputFile -Value $header
    
    try {
        $content = Get-Content -Path $file.FullName -Raw -ErrorAction Stop
        if ($content) {
            Add-Content -Path $outputFile -Value $content
        } else {
            Add-Content -Path $outputFile -Value "<empty file>"
        }
    } catch {
        Add-Content -Path $outputFile -Value "<could not read file or binary>"
    }
}

Write-Host "Created agents.md successfully."
