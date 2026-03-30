# ---------------------------------------------------------------------------
# Server
# Cheapest general-purpose VM available in Helsinki (zone fi-hel1).
# Plan 1xCPU-1GB: 1 vCPU, 1 GB RAM, ~€7.50 / month.
# ---------------------------------------------------------------------------
resource "upcloud_server" "server_01" {
  hostname = var.hostname
  zone     = "fi-hel1"
  plan     = "1xCPU-1GB"
  timezone = "UTC"
  firewall = true
  metadata = true

  template {
    # Ubuntu 24.04 LTS – public template available in all UpCloud zones.
    storage = "Ubuntu Server 24.04 LTS (Noble Numbat)"
    size    = 25
    title   = "${var.hostname}-disk"
  }

  network_interface {
    type = "public"
  }

  labels = {
    env        = "prod"
    production = "true"
  }

  login {
    user              = "ubuntu"
    keys              = var.ssh_public_keys
    password_delivery = "none"
    create_password   = false
  }
}

# ---------------------------------------------------------------------------
# Firewall
# Allow inbound SSH, HTTP (certbot), and HTTPS; drop everything else.
# ---------------------------------------------------------------------------
resource "upcloud_firewall_rules" "server_01" {
  server_id = upcloud_server.server_01.id

  firewall_rule {
    direction              = "in"
    action                 = "accept"
    protocol               = "tcp"
    family                 = "IPv4"
    destination_port_start = "22"
    destination_port_end   = "22"
    comment                = "Allow SSH"
  }

  firewall_rule {
    direction              = "in"
    action                 = "accept"
    protocol               = "tcp"
    family                 = "IPv4"
    destination_port_start = "80"
    destination_port_end   = "80"
    comment                = "Allow HTTP (certbot ACME + redirect)"
  }

  firewall_rule {
    direction              = "in"
    action                 = "accept"
    protocol               = "tcp"
    family                 = "IPv4"
    destination_port_start = "443"
    destination_port_end   = "443"
    comment                = "Allow HTTPS"
  }

  firewall_rule {
    direction = "in"
    action    = "drop"
    protocol  = "tcp"
    family    = "IPv4"
    comment   = "Drop all other inbound TCP traffic"
  }

  firewall_rule {
    direction = "in"
    action    = "drop"
    protocol  = "udp"
    family    = "IPv4"
    comment   = "Drop all other inbound UDP traffic"
  }

  firewall_rule {
    direction = "in"
    action    = "drop"
    protocol  = "tcp"
    family    = "IPv6"
    comment   = "Drop all other inbound TCP traffic"
  }

  firewall_rule {
    direction = "in"
    action    = "drop"
    protocol  = "udp"
    family    = "IPv6"
    comment   = "Drop all other inbound UDP traffic"
  }
}
