from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from accounts.views import AdminUserListView

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # LifeOS REST API
    path('api/auth/', include('accounts.urls')),
    path('api/', include('roadmaps.urls')),
    path('api/', include('progress.urls')),
    path('api/ai/', include('ai.urls')),
    
    # Admin User management API
    path('api/admin/users', AdminUserListView.as_view(), name='admin-user-list'),
    path('api/admin/users/<int:user_id>', AdminUserListView.as_view(), name='admin-user-delete'),
    
    # Serve Frontend SPA
    re_path(r'^(?!api|admin|static).*$', TemplateView.as_view(template_name='index.html'), name='frontend-spa'),
]
