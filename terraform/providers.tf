terraform {
  required_version = ">= 1.5"

  required_providers {
    upcloud = {
      source  = "UpCloudLtd/upcloud"
      version = "~> 5.0"
    }
  }
}

# Credentials are read from the UPCLOUD_USERNAME and UPCLOUD_PASSWORD
# environment variables. Do not hard-code them here.
provider "upcloud" {}
