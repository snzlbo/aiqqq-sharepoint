$siteUrl = "https://esq365.sharepoint.com/sites/dd-AIQQQ-dev"
Connect-PnPOnline $siteUrl -Interactive -ClientId ""

Set-PnPTenantSite -Url $siteUrl -DenyAddAndCustomizePages:$false

$siteCollection = Get-PnPSite
Set-PnPSite -Identity $siteCollection.URL -NoScriptSite $false