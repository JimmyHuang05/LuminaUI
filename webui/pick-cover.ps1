Add-Type -AssemblyName System.Windows.Forms
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$picker = New-Object System.Windows.Forms.OpenFileDialog
$owner = New-Object System.Windows.Forms.Form
try {
    $owner.TopMost = $true
    $picker.InitialDirectory = $env:LUMINA_COVER_DIRECTORY
    $picker.RestoreDirectory = $true
    $picker.Filter = 'Images (*.png;*.jpg;*.jpeg;*.webp)|*.png;*.jpg;*.jpeg;*.webp'
    if ($picker.ShowDialog($owner) -eq 'OK') { [Console]::Write($picker.FileName) }
} finally {
    $picker.Dispose()
    $owner.Dispose()
}
