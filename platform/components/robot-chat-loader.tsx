"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const RobotChat = dynamic(() => import("@/components/robot-chat").then((module) => module.RobotChat), { ssr: false });

/**
 * El asistente Bambú se descarga cuando el navegador queda libre, no con la página: así no compite con el
 * contenido principal (título, video, productos) por la red ni por el hilo de la interfaz. La propuesta viva no lo
 * carga: tiene su propio contacto con el asesor y un modo presentación a pantalla completa. La biblioteca privada de
 * Robótica (/libros-robotica) tampoco: su visor ocupa la pantalla y la mascota animada lo haría ir a tirones.
 */
export function RobotChatLoader() {
  const [ready, setReady] = useState(false);
  const pathname = usePathname();
  const hidden = pathname.startsWith("/propuesta/") || pathname === "/libros-robotica" || pathname.startsWith("/libros-robotica/");
  useEffect(() => {
    const start = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(start, 2000);
    return () => clearTimeout(timer);
  }, []);
  return ready && !hidden ? <RobotChat /> : null;
}
