# Use an official Linux distribution as a parent image
FROM node:latest

# Create a directory for your application
WORKDIR /app

# Expose port 3001 to the host only if needed
EXPOSE 3001

# Copy a script to the container
COPY ./entrypoint.sh /entrypoint.sh

# Make the script executable
RUN chmod +x /entrypoint.sh

# Set the script as the entry point
ENTRYPOINT ["/entrypoint.sh"]