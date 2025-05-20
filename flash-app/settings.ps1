$siteUrl = "https://demosfx.sharepoint.com/sites/test-ff"
Connect-PnPOnline $siteUrl -Interactive -ClientId "9297e1ce-42b6-49f3-a24f-50200a5885e5"

Set-PnPTenantSite -Url $siteUrl -DenyAddAndCustomizePages:$false

$siteCollection = Get-PnPSite
Set-PnPSite -Identity $siteCollection.URL -NoScriptSite $false
