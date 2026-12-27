export const technologies = [
  ['php', 'PHP', 'https://www.php.net/'], ['nextdotjs', 'Next.js', 'https://nextjs.org/'],
  ['react', 'React', 'https://react.dev/'], ['typescript', 'TypeScript', 'https://www.typescriptlang.org/'],
  ['postgresql', 'PostgreSQL', 'https://www.postgresql.org/'], ['threedotjs', 'Three.js', 'https://threejs.org/'],
  ['javascript', 'JavaScript', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript'], ['tailwindcss', 'Tailwind CSS', 'https://tailwindcss.com/'],
  ['laravel', 'Laravel', 'https://laravel.com/'], ['nodedotjs', 'Node.js', 'https://nodejs.org/'],
  ['mysql', 'MySQL', 'https://www.mysql.com/'], ['mongodb', 'MongoDB', 'https://www.mongodb.com/'],
  ['redis', 'Redis', 'https://redis.io/'], ['docker', 'Docker', 'https://www.docker.com/'],
  ['git', 'Git', 'https://git-scm.com/'], ['github', 'GitHub', 'https://github.com/'],
  ['figma', 'Figma', 'https://www.figma.com/'], ['wordpress', 'WordPress', 'https://wordpress.org/'],
  ['python', 'Python', 'https://www.python.org/'], ['go', 'Go', 'https://go.dev/'],
  ['vuedotjs', 'Vue.js', 'https://vuejs.org/'], ['nuxt', 'Nuxt', 'https://nuxt.com/'],
  ['nginx', 'NGINX', 'https://nginx.org/'], ['bootstrap', 'Bootstrap', 'https://getbootstrap.com/'],
] as const

export const infrastructureTechnologies = [
  ['ubuntu', 'Ubuntu Server', 'https://ubuntu.com/server'], ['debian', 'Debian', 'https://www.debian.org/'],
  ['linux', 'Linux', 'https://www.kernel.org/'], ['gnubash', 'Bash', 'https://www.gnu.org/software/bash/'],
  ['ansible', 'Ansible', 'https://docs.ansible.com/'], ['proxmox', 'Proxmox VE', 'https://www.proxmox.com/en/proxmox-virtual-environment/overview'],
  ['kubernetes', 'Kubernetes', 'https://kubernetes.io/'], ['mikrotik', 'MikroTik RouterOS', 'https://mikrotik.com/software'],
  ['cisco', 'Cisco Packet Tracer', 'https://www.netacad.com/cisco-packet-tracer'], ['wireshark', 'Wireshark', 'https://www.wireshark.org/'],
  ['pfsense', 'pfSense', 'https://www.pfsense.org/'], ['opnsense', 'OPNsense', 'https://opnsense.org/'],
  ['wireguard', 'WireGuard', 'https://www.wireguard.com/'], ['openvpn', 'OpenVPN', 'https://openvpn.net/community/'],
  ['prometheus', 'Prometheus', 'https://prometheus.io/'], ['grafana', 'Grafana', 'https://grafana.com/oss/grafana/'],
] as const

export function technologyBrand(name: string) {
  return [...technologies, ...infrastructureTechnologies].find(([, label]) => label.toLowerCase() === name.trim().toLowerCase())
}
