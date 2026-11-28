# Build the Vue application. Build this Dockerfile with the repository root as
# the build context so both frontend-vue and Backend are available.
FROM node:22-alpine AS frontend-build
WORKDIR /workspace/frontend-vue
COPY frontend-vue/package.json frontend-vue/package-lock.json ./
RUN npm ci
COPY frontend-vue/ ./
RUN npm run build

# Build the Spring Boot application with the Vue bundle as its static site.
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY Backend/pom.xml Backend/pom.xml
COPY Backend/src/main/java Backend/src/main/java
COPY Backend/src/main/resources/application.properties Backend/src/main/resources/
COPY Backend/src/main/resources/db Backend/src/main/resources/db
COPY --from=frontend-build /workspace/frontend-vue/dist Backend/src/main/resources/static
RUN mvn -f Backend/pom.xml clean package -Dmaven.test.skip=true

# Run the combined frontend and backend application.
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/Backend/target/*.jar app.jar

EXPOSE 8080
ENV PORT=8080

ENTRYPOINT ["java", "-jar", "app.jar"]
