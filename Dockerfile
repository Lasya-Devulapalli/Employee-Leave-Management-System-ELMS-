FROM node:22-bookworm-slim AS ui
WORKDIR /ui
COPY ["Employee-Leave-Management-System FE/package*.json", "./"]
RUN npm ci --no-audit --no-fund
COPY ["Employee-Leave-Management-System FE/src", "./src"]
COPY ["Employee-Leave-Management-System FE/public", "./public"]
RUN REACT_APP_API_URL=/api npm run build

FROM maven:3.9-eclipse-temurin-17 AS api
WORKDIR /api
COPY ["EmployeeLeaveManagement BE/pom.xml", "./"]
COPY ["EmployeeLeaveManagement BE/src/main", "./src/main"]
COPY --from=ui /ui/build/ ./src/main/resources/static/
RUN cp src/main/resources/application.properties.example src/main/resources/application.properties && mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=api /api/target/*.jar /app/elms.jar
ENV SPRING_PROFILES_ACTIVE=prod FILE_UPLOAD_DIR=/data/uploads SPRING_JPA_SHOW_SQL=false
EXPOSE 8080
ENV SERVER_SERVLET_SESSION_COOKIE_SECURE=true SERVER_SERVLET_SESSION_COOKIE_SAME_SITE=strict
ENTRYPOINT ["java","-jar","/app/elms.jar"]
