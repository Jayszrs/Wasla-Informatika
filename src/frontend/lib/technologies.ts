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

export function technologyBrand(name: string) {
  return technologies.find(([, label]) => label.toLowerCase() === name.trim().toLowerCase())
}
