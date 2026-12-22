#!/bin/bash
curl -s 'https://b34d1d4e.berezne-pamyataye.pages.dev/pdf-images/-000.jpg' -w '\nHTTP_CODE: %{http_code}\n' -o /dev/null