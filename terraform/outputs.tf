output "server_ip" {
  description = "Public IP address of the server."
  value       = upcloud_server.server_01.network_interface[0].ip_address
}

output "server_hostname" {
  description = "Hostname of the server."
  value       = upcloud_server.server_01.hostname
}

output "server_id" {
  description = "UpCloud UUID of the server."
  value       = upcloud_server.server_01.id
}
