En este proyecto de Protube, llamado CubeTube, se entrega el MVP de lo que se pedia para la entrega. 
De contenido adicional, hemos hecho que se pueda personalizar la foto de perfil del avatar del usuario, y este ya tenga por defecto un canal creado vacio. En los videos tambien se puede elegir la miniatura de estos. Y por ultimo, de manera similar al Youtube original, al lado de un video, puedes ver mas accesos con miniaturas a otros videos.
Como equipo hemos trabajado siguiendo el metodo Kanban, el cual es una metodologia de Agile. A partir de un proyecto de Github, hemos hecho un tablero de Kanban para organizarnos las tareas/features de los Sprints

Las variables necesarias para hacer funcionar este entorno serian:
VITE_API_DOMAIN=http://localhost:8080
VITE_MEDIA_DOMAIN=http://localhost:8080
ENV_PROTUBE_GOOGLE_CLIENT_ID=<client-id>
ENV_PROTUBE_GOOGLE_CLIENT_SECRET=<client-secret>

Las dos primeras estan relacionadas con el frontend, mientras que las dos últimas estan relacionadas con es sistema de autenticacion del backend.

Por último, ENV_PROTUBE_STORE_DIR ,  es donde se encuentran los videos y los datos de estos, de la app.

El backend del proyecto funciona usando la comanda, docker-compose up
Para iniciar el frontend hay que poner npm run dev
