#!/bin/bash
gunicorn timesheet.wsgi:application --workers 2 --timeout 300 --bind 0.0.0.0:80