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

# ---------------------------------------------------------------------------
# Server
# Cheapest general-purpose VM available in Helsinki (zone fi-hel1).
# Plan DEV-1xCPU-1GB: 1 vCPU, 1 GB RAM, ~$3.50 / month.
# ---------------------------------------------------------------------------
resource "upcloud_server" "app" {
  hostname = var.hostname
  zone     = "fi-hel1"
  plan     = "DEV-1xCPU-1GB"

  template {
    # Ubuntu 22.04 LTS – public template available in all UpCloud zones.
    storage = "Ubuntu Server 22.04 LTS (Jammy Jellyfish)"
    size    = 25
    title   = "${var.hostname}-disk"
  }

  network_interface {
    type = "public"
  }

  login {
    user = "ubuntu"
    keys = var.ssh_public_keys
  }
}

# ---------------------------------------------------------------------------
# Firewall
# Allow inbound SSH, HTTP, and HTTPS; drop everything else.
# ---------------------------------------------------------------------------
resource "upcloud_firewall_rules" "app" {
  server_id = upcloud_server.app.id

  firewall_rule {
    direction      = "in"
    action         = "accept"
    protocol       = "tcp"
    dst_port_start = "22"
    dst_port_end   = "22"
    comment        = "Allow SSH"
  }

  firewall_rule {
    direction      = "in"
    action         = "accept"
    protocol       = "tcp"
    dst_port_start = "80"
    dst_port_end   = "80"
    comment        = "Allow HTTP"
  }

  firewall_rule {
    direction      = "in"
    action         = "accept"
    protocol       = "tcp"
    dst_port_start = "443"
    dst_port_end   = "443"
    comment        = "Allow HTTPS"
  }

  firewall_rule {
    direction = "in"
    action    = "drop"
    protocol  = "tcp"
    comment   = "Drop all other inbound TCP traffic"
  }

  firewall_rule {
    direction = "in"
    action    = "drop"
    protocol  = "udp"
    comment   = "Drop all other inbound UDP traffic"
  }
}
