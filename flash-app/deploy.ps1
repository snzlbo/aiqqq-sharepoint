$siteUrl =  "https://esq365.sharepoint.com/sites/dd-AIQQQ-dev"
$localFolderPath = "./dist"
$documentLibraryName = "Frontend"

Connect-PnPOnline $siteUrl -Interactive -ClientId ""

$webServerRelativeUrl = (Get-PnPWeb).ServerRelativeUrl.TrimEnd('/')

$files = Get-ChildItem -Path $localFolderPath -Recurse -File

foreach ($file in $files) {
    try {
        $relativePath = $file.FullName.Substring($localFolderPath.Length)
        $relativePath = $relativePath.TrimStart('\') -replace '\\', '/'

        $targetFolder = "$webServerRelativeUrl/$documentLibraryName/$relativePath"
        $targetFolder = [System.IO.Path]::GetDirectoryName($targetFolder)
        $targetFolder = $targetFolder -replace '\\', '/'

        Write-Host "Uploading $($file.Name) to $targetFolder"

        $folder = Get-PnPFolder -Url $targetFolder -ErrorAction SilentlyContinue
        if (-not $folder) {
            Write-Host "Creating folder $targetFolder"
            $parentFolderUrl = [System.IO.Path]::GetDirectoryName($targetFolder) -replace '\\', '/'
            $newFolderName = [System.IO.Path]::GetFileName($targetFolder)
            Add-PnPFolder -Name $newFolderName -Folder $parentFolderUrl
        }

        Add-PnPFile -Path $file.FullName -Folder $targetFolder
    }
    catch {
        Write-Error "Failed to upload $($file.FullName): $_"
    }
}

# Disconnect from SharePoint
Disconnect-PnPOnline