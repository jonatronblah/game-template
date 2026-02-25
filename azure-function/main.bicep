// azure-function/main.bicep
param location string = resourceGroup().location
param functionName string = 'trellis3dapi${uniqueString(resourceGroup().id)}'
param storageAccountName string = 'trellis3d${uniqueString(resourceGroup().id)}'

resource storageAccount 'Microsoft.Storage/storageAccounts@2023-01-01' = {
  name: storageAccountName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
}

resource functionApp 'Microsoft.Web/sites@2022-03-01' = {
  name: functionName
  location: location
  kind: 'functionapp'
  properties: {
    siteConfig: {
      appSettings: [
        {
          name: 'FUNCTIONS_WORKER_RUNTIME'
          value: 'python'
        }
        {
          name: 'FUNCTIONS_EXTENSION_VERSION'
          value: '~4'
        }
        {
          name: 'WEBSITE_RUN_FROM_PACKAGE'
          value: '1'
        }
        {
          name: 'APPINSIGHTS_INSTRUMENTATIONKEY'
          value: appInsights.properties.InstrumentationKey
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsights.properties.ConnectionString
        }
      ]
      alwaysOn: true
    }
    serverFarmId: appServicePlan.id
  }
}

resource appServicePlan 'Microsoft.Web/serverfarms@2022-03-01' = {
  name: 'trellis3d-plan-${uniqueString(resourceGroup().id)}'
  location: location
  sku: {
    name: 'Y1'
    tier: 'Dynamic'
  }
  properties: {
    reserved: true
  }
}

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: 'trellis3d-appinsights-${uniqueString(resourceGroup().id)}'
  location: location
  properties: {
    Application_Type: 'web'
  }
}

resource functionAppSettings 'Microsoft.Web/sites/config@2022-03-01' = {
  name: '${functionName}/appsettings'
  properties: {
    AzureWebJobsStorage: reference(storageAccount.id, '2023-01-01').primaryConnectionString
    WEBSITE_CONTENTAZUREFILECONNECTIONSTRING: reference(storageAccount.id, '2023-01-01').primaryConnectionString
    REPLICATE_API_KEY: '@Microsoft.KeyVault(SecretUri=https://myvault.vault.azure.net/secrets/ReplicateApiKey/)'
    AZURE_BLOB_CONNECTION_STRING: reference(storageAccount.id, '2023-01-01').primaryConnectionString
  }
  dependsOn: [
    functionApp
    storageAccount
  ]
}

output functionAppUrl string = 'https://${functionName}.azurewebsites.net'
