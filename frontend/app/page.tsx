// app/page.tsx
// La raíz del sistema redirige directo al login
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/login')
}