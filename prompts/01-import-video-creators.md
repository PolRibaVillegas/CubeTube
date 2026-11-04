# Import video creators at startup

**Approved on:** 2026-11-04
**Approved by:** Project team request
**Used for:** Implementing backend synchronization between video metadata and persisted users/channels

## Prompt

Necesito implementar en el backend una sincronización al iniciar la API. Los vídeos existentes se leen desde
archivos JSON ubicados en el directorio configurado por `pro_tube.store.dir`. Cada JSON contiene un `id` y un campo
`user`. Para cada vídeo, debe existir un usuario con ese nombre y un canal asociado; si no existe, hay que crear un
usuario importado sin credenciales utilizables. El ID del vídeo debe añadirse al canal. La operación debe ser
idempotente: no debe duplicar usuarios ni vídeos al reiniciar la aplicación. Hay que respetar la arquitectura
existente, activar el proceso mediante la configuración de carga inicial y añadir pruebas.

## Notes

The implementation reuses the existing `Channel.videos` representation because the catalog currently reads video
metadata from the filesystem rather than persisting `Video` entities.

## Follow-up

The same filesystem metadata is also the source for catalog comments. The comments endpoint reads `meta.comments`
from the video's JSON file and exposes the original author and timestamp without requiring authentication.
