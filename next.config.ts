import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // O Sequelize e o driver sqlite3 (que tem código nativo) rodam direto no Node,
  // sem passar pelo bundler do Next
  serverExternalPackages: ['sequelize', 'sqlite3'],
}

export default nextConfig
