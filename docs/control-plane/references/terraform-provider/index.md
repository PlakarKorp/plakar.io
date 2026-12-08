

# Terraform provider reference

This section lists every argument and attribute of every resource and data
source in the `plakarkorp/plakar` Terraform provider, version 0.11.1. For an
introduction to what these resources are and how to use them, see
[Terraform Provider](../../infrastructure-as-code/terraform).

## Provider

Manage Plakar backup configuration — stores, connectors and schedules — through
the Plakar management API.

### Example Usage

```terraform
provider "plakar" {
  api_url = "https://plakar.example.com" # or PLAKAR_API_URL
  api_key = var.plakar_api_key           # or PLAKAR_API_KEY
}
```

**Optional**

| Argument          | Type              | Description                                                                                           |
| ----------------- | ----------------- | ----------------------------------------------------------------------------------------------------- |
| `api_key`         | String, Sensitive | API key of a service account (pcp_ak_...). Falls back to PLAKAR_API_KEY.                              |
| `api_url`         | String            | Base URL of the Plakar management API, e.g. https://plakar.example.com. Falls back to PLAKAR_API_URL. |
| `organization_id` | String            | Organization to operate in, when different from the one the API key is bound to.                      |

## Resources and data sources






## [plakar_connector](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/connector/index.md)



## [plakar_data_class](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/data-class/index.md)



## [plakar_environment](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/environment/index.md)



## [plakar_grant](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/grant/index.md)



## [plakar_integration](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/integration/index.md)



## [plakar_inventory](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/inventory/index.md)



## [plakar_inventory_resource](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/inventory-resource/index.md)



## [plakar_member](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/member/index.md)



## [plakar_organization](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/organization/index.md)



## [plakar_resource](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/resource/index.md)



## [plakar_schedule](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/schedule/index.md)



## [plakar_secret_provider](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/secret-provider/index.md)



## [plakar_store](https://www.stg.plakar.io/docs/control-plane/references/terraform-provider/store/index.md)




