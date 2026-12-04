FROM php:8.3-apache

RUN docker-php-ext-install pdo_mysql \
    && a2enmod rewrite headers \
    && printf 'expose_php=Off\ndisplay_errors=Off\nlog_errors=On\n' > /usr/local/etc/php/conf.d/stemlab.ini

COPY deploy/apache/docker-vhost.conf /etc/apache2/sites-available/000-default.conf
COPY . /var/www/html
WORKDIR /var/www/html

RUN sed -i 's/\r$//' /var/www/html/deploy/docker-entrypoint.sh \
    && chmod +x /var/www/html/deploy/docker-entrypoint.sh \
    && chown -R www-data:www-data /var/www/html/storage

EXPOSE 80
ENTRYPOINT ["/var/www/html/deploy/docker-entrypoint.sh"]
