// Página /perfil para cualquier persona con sesión (paciente o nutricionista).
// Reutiliza el mismo componente de perfil del panel admin, dentro del sitio público.
import Perfil from './admin/Perfil';

export default function MiPerfil() {
  return (
    <div className="container py-4">
      <Perfil />
    </div>
  );
}
