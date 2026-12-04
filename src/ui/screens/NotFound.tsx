import { EmptyState } from '../components/EmptyState'
import { Link } from '../components/Link'
import { LINK_CLASS } from '../components/linkStyle'

export function NotFound({ path }: { path: string }) {
  return (
    <EmptyState
      icon="info"
      title="Halaman tidak ditemukan"
      message={`Alamat "${path}" tidak dikenal. Mungkin berkasnya dipindahkan ke arsip lain.`}
      action={<Link to="/office" className={LINK_CLASS}>Kembali ke Ruang Kerja</Link>}
    />
  )
}
