from django.urls import include, path

# The admin is not routed: the pilot has no staff account, and a login page
# with no account is only a place to guess passwords. The app and its models
# stay installed, so the admin can be added back with one line if it is needed.
urlpatterns = [
    path("api/", include("catalog.api_urls")),
    path("", include("catalog.urls")),
]
