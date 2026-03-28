output "server_ip" {
  description = "Public IP address of the server."
  value       = upcloud_server.app.network_interface[0].ip_address
}

output "server_hostname" {
  description = "Hostname of the server."
  value       = upcloud_server.app.hostname
}

output "server_id" {
  description = "UpCloud UUID of the server."
  value       = upcloud_server.app.id
}
