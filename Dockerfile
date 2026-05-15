


#FROM nginx:alpine
# Copy the already-built dist from Jenkins workspace
#COPY dist/ /usr/share/nginx/html
#COPY --from=build /app/dist /usr/share/nginx/html

#EXPOSE 80
#CMD ["nginx", "-g", "daemon off;"]

FROM nginx:alpine
# Copy the already-built dist from Jenkins workspace
COPY dist/ /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]