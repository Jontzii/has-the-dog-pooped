variable "hostname" {
  description = "Hostname for the server."
  type        = string
  default     = "has-the-dog-pooped"
}

variable "ssh_public_keys" {
  description = "List of SSH public keys to authorize on the server."
  type        = list(string)
}
