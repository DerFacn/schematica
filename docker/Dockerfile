# Lightweight variant: BusyBox httpd (~5 MB image). The app is 100% static.
FROM busybox:1.37
COPY index.html /www/index.html
COPY css /www/css
COPY js /www/js
COPY docker/httpd.conf /etc/httpd.conf
EXPOSE 24817
USER 65534:65534
CMD ["httpd", "-f", "-v", "-p", "24817", "-h", "/www", "-c", "/etc/httpd.conf"]
