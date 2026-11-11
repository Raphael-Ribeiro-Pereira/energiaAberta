// Mostra o endereço do app na rede local + um QR code para abrir no celular.
// Uso: node scripts/qr.js 5173   (a porta é opcional)
import os from 'node:os'
import qrcode from 'qrcode-terminal'

const porta = process.argv[2] || '5173'

// IPs IPv4 desta máquina, ignorando adaptadores virtuais (WSL, VirtualBox, Docker...)
const prioridade = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2)
const ips = Object.entries(os.networkInterfaces())
  .filter(([nome]) => !/vEthernet|WSL|VirtualBox|VMware|Hyper-V|Docker|Loopback|Tailscale|ZeroTier/i.test(nome))
  .flatMap(([, lista]) => lista ?? [])
  .filter((rede) => rede.family === 'IPv4' && !rede.internal)
  .map((rede) => rede.address)
  .sort((a, b) => prioridade(a) - prioridade(b))

if (!ips.length) {
  console.log('\n⚠️  Nenhuma rede encontrada. Conecte o PC ao Wi-Fi (ou ao roteador do celular) e rode de novo.\n')
} else {
  const endereco = `http://${ips[0]}:${porta}`
  console.log('\n📱 Aponte a câmera do celular (no MESMO Wi-Fi do computador):\n')
  qrcode.generate(endereco, { small: true })
  console.log(`\n   ${endereco}`)
  if (ips.length > 1) console.log(`   Se não abrir, tente: ${ips.slice(1).map((ip) => `http://${ip}:${porta}`).join('  ')}`)
  console.log('')
}
