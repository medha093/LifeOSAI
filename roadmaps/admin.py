from django.contrib import admin
from .models import Roadmap, Module, Topic


class ModuleInline(admin.TabularInline):
    model = Module
    extra = 0
    fields = ['title', 'order', 'description']
    ordering = ['order']


class TopicInline(admin.TabularInline):
    model = Topic
    extra = 0
    fields = ['title', 'slug', 'order', 'youtube_url']
    ordering = ['order']


@admin.register(Roadmap)
class RoadmapAdmin(admin.ModelAdmin):
    list_display = ['title', 'slug', 'category', 'difficulty', 'published', 'created_at']
    list_filter = ['category', 'difficulty', 'published']
    search_fields = ['title', 'slug', 'description']
    prepopulated_fields = {'slug': ('title',)}
    inlines = [ModuleInline]
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    list_display = ['title', 'roadmap', 'order', 'created_at']
    list_filter = ['roadmap']
    search_fields = ['title']
    ordering = ['roadmap', 'order']
    inlines = [TopicInline]


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ['title', 'module', 'order', 'has_video', 'created_at']
    list_filter = ['module__roadmap']
    search_fields = ['title', 'description']
    ordering = ['module', 'order']
    readonly_fields = ['created_at', 'updated_at']

    def has_video(self, obj):
        return bool(obj.youtube_url)
    has_video.boolean = True
    has_video.short_description = 'Has Video'
