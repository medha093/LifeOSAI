import os
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from django.utils import timezone
from accounts.models import User
from roadmaps.models import Roadmap, Module, Topic
from progress.models import UserRoadmap, TopicProgress


class Command(BaseCommand):
    help = "Seeds database with demo users, the Python Developer Roadmap, and additional learning roadmaps."

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("[*] Starting database seeding..."))

        # 1. Create Admin User
        admin_email = "admin@lifeos.ai"
        admin_user, created = User.objects.get_or_create(
            email=admin_email,
            defaults={
                "name": "Alex Vance (Admin)",
                "role": "admin",
                "is_staff": True,
                "is_superuser": True,
                "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            }
        )
        admin_user.set_password("Admin@123")
        admin_user.role = "admin"
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        self.stdout.write(self.style.SUCCESS(f"[OK] Admin user ready: {admin_email} / Admin@123"))

        # 2. Create Demo Learner
        demo_email = "demo@lifeos.ai"
        demo_user, created = User.objects.get_or_create(
            email=demo_email,
            defaults={
                "name": "Sarah Miller",
                "role": "user",
                "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            }
        )
        demo_user.set_password("Learner@123")
        demo_user.save()
        self.stdout.write(self.style.SUCCESS(f"[OK] Learner user ready: {demo_email} / Learner@123"))

        # 3. Create Python Developer Roadmap
        python_roadmap, _ = Roadmap.objects.update_or_create(
            slug="python-developer",
            defaults={
                "title": "Python Developer Roadmap",
                "description": "Master Python from foundational programming syntax to advanced object-oriented design, intermediate language features, and robust backend web development with Django & REST APIs.",
                "category": "Backend Development",
                "difficulty": "Beginner",
                "thumbnail": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&auto=format&fit=crop&q=80",
                "published": True,
            }
        )

        # Clear existing modules/topics for clean re-seed
        python_roadmap.modules.all().delete()

        modules_data = [
            {
                "title": "Module 1: Python Fundamentals",
                "description": "Get started with Python syntax, core primitives, control flow, loops, and function definitions.",
                "order": 1,
                "topics": [
                    {
                        "title": "Introduction to Python",
                        "slug": "introduction-to-python",
                        "description": "Learn what Python is, its philosophy, ecosystem, versatility across AI and web, and core execution model.",
                        "youtube_url": "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
                        "order": 1
                    },
                    {
                        "title": "Installing Python",
                        "slug": "installing-python",
                        "description": "Set up Python 3 runtime, pip package manager, virtual environments, and VS Code development environment.",
                        "youtube_url": "https://www.youtube.com/watch?v=YYXdXT2l-Gg",
                        "order": 2
                    },
                    {
                        "title": "Variables",
                        "slug": "variables",
                        "description": "Understand variable declaration, dynamic typing, naming conventions (PEP 8), and memory references in Python.",
                        "youtube_url": "https://www.youtube.com/watch?v=khKv-8q7YmY",
                        "order": 3
                    },
                    {
                        "title": "Data Types",
                        "slug": "data-types",
                        "description": "Deep dive into primitive data types: integers, floats, strings, booleans, and collection basics.",
                        "youtube_url": "https://www.youtube.com/watch?v=khKv-8q7YmY",
                        "order": 4
                    },
                    {
                        "title": "Operators",
                        "slug": "operators",
                        "description": "Arithmetic, comparison, logical, identity, and membership operators with operator precedence.",
                        "youtube_url": "https://www.youtube.com/watch?v=v5MR5JnKcZI",
                        "order": 5
                    },
                    {
                        "title": "Conditional Statements",
                        "slug": "conditional-statements",
                        "description": "Branching logic with if, elif, and else statements, boolean evaluation, and ternary expressions.",
                        "youtube_url": "https://www.youtube.com/watch?v=6iF8Xb7Z3wQ",
                        "order": 6
                    },
                    {
                        "title": "Loops",
                        "slug": "loops",
                        "description": "Iterating collections with for loops, range(), while loops, loop control (break, continue, pass), and else clauses.",
                        "youtube_url": "https://www.youtube.com/watch?v=6iF8Xb7Z3wQ",
                        "order": 7
                    },
                    {
                        "title": "Functions",
                        "slug": "functions",
                        "description": "Defining reusable functions, positional/keyword arguments, *args and **kwargs, return values, and scope.",
                        "youtube_url": "https://www.youtube.com/watch?v=9Os0o3wzS_I",
                        "order": 8
                    },
                ]
            },
            {
                "title": "Module 2: Object Oriented Programming",
                "description": "Learn the pillars of OOP to design scalable, clean, and maintainable software architectures.",
                "order": 2,
                "topics": [
                    {
                        "title": "Classes and Objects",
                        "slug": "classes-and-objects",
                        "description": "Understanding object-oriented paradigm, creating classes, instantiating objects, and understanding self.",
                        "youtube_url": "https://www.youtube.com/watch?v=ZDa-Z5JzLYM",
                        "order": 1
                    },
                    {
                        "title": "Constructor",
                        "slug": "constructor",
                        "description": "Mastering the __init__ initializer method, instance attributes vs class attributes.",
                        "youtube_url": "https://www.youtube.com/watch?v=ZDa-Z5JzLYM",
                        "order": 2
                    },
                    {
                        "title": "Inheritance",
                        "slug": "inheritance",
                        "description": "Reusing and extending class behavior, super() calls, single vs multiple inheritance, and method overriding.",
                        "youtube_url": "https://www.youtube.com/watch?v=RSl87lqOXDE",
                        "order": 3
                    },
                    {
                        "title": "Polymorphism",
                        "slug": "polymorphism",
                        "description": "Duck typing in Python, operator overloading with dunder methods (__str__, __repr__, __len__), and polymorphic dispatch.",
                        "youtube_url": "https://www.youtube.com/watch?v=P1aL1g7UaQc",
                        "order": 4
                    },
                    {
                        "title": "Encapsulation",
                        "slug": "encapsulation",
                        "description": "Information hiding, public, protected (_var) and private (__var) conventions, getters, setters, and @property decorator.",
                        "youtube_url": "https://www.youtube.com/watch?v=W5o45Gq59v4",
                        "order": 5
                    },
                ]
            },
            {
                "title": "Module 3: Python Intermediate",
                "description": "Supercharge your Python skills with advanced language constructs, functional patterns, and robust error management.",
                "order": 3,
                "topics": [
                    {
                        "title": "List Comprehension",
                        "slug": "list-comprehension",
                        "description": "Write elegant, concise list, dict, and set comprehensions with conditional filters.",
                        "youtube_url": "https://www.youtube.com/watch?v=3dt4GOnCXJA",
                        "order": 1
                    },
                    {
                        "title": "Lambda Functions",
                        "slug": "lambda-functions",
                        "description": "Anonymous single-line functions, using lambda with map(), filter(), and sorted() key functions.",
                        "youtube_url": "https://www.youtube.com/watch?v=25ovCm9jKfA",
                        "order": 2
                    },
                    {
                        "title": "Decorators",
                        "slug": "decorators",
                        "description": "Higher-order functions, wrapping behaviors, preserving metadata with functools.wraps, and decorators with arguments.",
                        "youtube_url": "https://www.youtube.com/watch?v=FsAPt_9Bf3U",
                        "order": 3
                    },
                    {
                        "title": "Generators",
                        "slug": "generators",
                        "description": "Memory-efficient iteration using the yield keyword, generator expressions, and pipeline data streaming.",
                        "youtube_url": "https://www.youtube.com/watch?v=bD05uGo_sVI",
                        "order": 4
                    },
                    {
                        "title": "Exception Handling",
                        "slug": "exception-handling",
                        "description": "Defensive programming with try, except, else, finally blocks, and custom Exception classes.",
                        "youtube_url": "https://www.youtube.com/watch?v=NIWwJbo-9_8",
                        "order": 5
                    },
                    {
                        "title": "File Handling",
                        "slug": "file-handling",
                        "description": "Reading and writing text and binary files, context managers (with statement), CSV, and JSON parsing.",
                        "youtube_url": "https://www.youtube.com/watch?v=Uh2ebFW8OYM",
                        "order": 6
                    },
                ]
            },
            {
                "title": "Module 4: Backend Development",
                "description": "Build high-performance web servers, RESTful APIs, and secure authentication systems with Django and modern backend standards.",
                "order": 4,
                "topics": [
                    {
                        "title": "HTTP Basics",
                        "slug": "http-basics",
                        "description": "Client-server architecture, HTTP methods (GET, POST, PUT, DELETE, PATCH), headers, status codes, and request lifecycles.",
                        "youtube_url": "https://www.youtube.com/watch?v=iYM2zFP3Zn0",
                        "order": 1
                    },
                    {
                        "title": "Flask",
                        "slug": "flask",
                        "description": "Microframework fundamentals: routing, request handling, Jinja templates, and building lightweight microservices.",
                        "youtube_url": "https://www.youtube.com/watch?v=Z1RJmh_OqeA",
                        "order": 2
                    },
                    {
                        "title": "Django",
                        "slug": "django",
                        "description": "The batteries-included web framework: MTV architecture, ORM models, views, URL routing, migrations, and Admin panel.",
                        "youtube_url": "https://www.youtube.com/watch?v=rHux0gMZ3Eg",
                        "order": 3
                    },
                    {
                        "title": "REST APIs",
                        "slug": "rest-apis",
                        "description": "Architecting RESTful services, serialization, content negotiation, pagination, filtering, and API testing with DRF.",
                        "youtube_url": "https://www.youtube.com/watch?v=-MTSQjw5DrM",
                        "order": 4
                    },
                    {
                        "title": "Authentication",
                        "slug": "authentication",
                        "description": "Secure password hashing (PBKDF2, bcrypt), session-based auth, token auth, permissions, and role-based access control.",
                        "youtube_url": "https://www.youtube.com/watch?v=2hqnxB47JwI",
                        "order": 5
                    },
                    {
                        "title": "JWT",
                        "slug": "jwt",
                        "description": "JSON Web Tokens: header, payload, signature, stateless authentication, access/refresh token rotation, and security considerations.",
                        "youtube_url": "https://www.youtube.com/watch?v=7Q17ubqLfaM",
                        "order": 6
                    },
                ]
            }
        ]

        for mod_data in modules_data:
            topics_data = mod_data.pop("topics")
            module = Module.objects.create(roadmap=python_roadmap, **mod_data)
            for t_data in topics_data:
                Topic.objects.create(module=module, **t_data)

        self.stdout.write(self.style.SUCCESS("[OK] Python Developer Roadmap created with 4 modules and 25 topics."))

        # 4. Create an additional Roadmap: Full-Stack Web Development
        web_roadmap, _ = Roadmap.objects.update_or_create(
            slug="fullstack-web-developer",
            defaults={
                "title": "Full-Stack Web Developer Roadmap",
                "description": "Become an industry-ready full stack engineer mastering modern HTML/CSS, JavaScript ES6+, React, Node.js/Django backend, and production deployments.",
                "category": "Web Development",
                "difficulty": "Intermediate",
                "thumbnail": "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&auto=format&fit=crop&q=80",
                "published": True,
            }
        )
        web_roadmap.modules.all().delete()
        web_mod1 = Module.objects.create(
            roadmap=web_roadmap,
            title="Module 1: Modern Frontend Foundations",
            description="Semantic HTML5, CSS3 Grid & Flexbox, Responsive Design, and modern ES6+ JavaScript.",
            order=1
        )
        Topic.objects.create(
            module=web_mod1,
            title="HTML5 & Semantic Markup",
            slug="html5-semantic-markup",
            description="Structure accessible and SEO-optimized web documents with semantic HTML5 tags.",
            youtube_url="https://www.youtube.com/watch?v=kUMe1FH4CHE",
            order=1
        )
        Topic.objects.create(
            module=web_mod1,
            title="Modern CSS & Responsive Layouts",
            slug="modern-css-responsive",
            description="Master CSS Flexbox, Grid, Custom Properties (variables), and media queries.",
            youtube_url="https://www.youtube.com/watch?v=1PnVor36_40",
            order=2
        )
        Topic.objects.create(
            module=web_mod1,
            title="JavaScript ES6+ & Async Programming",
            slug="javascript-es6-async",
            description="Promises, async/await, DOM manipulation, Fetch API, and event handling.",
            youtube_url="https://www.youtube.com/watch?v=hdI2bqOjy3c",
            order=3
        )

        web_mod2 = Module.objects.create(
            roadmap=web_roadmap,
            title="Module 2: React & State Management",
            description="Component-driven UI, Hooks, State, Routing, and API integration.",
            order=2
        )
        Topic.objects.create(
            module=web_mod2,
            title="React Fundamentals & Hooks",
            slug="react-fundamentals-hooks",
            description="Components, JSX, useState, useEffect, custom hooks, and component lifecycle.",
            youtube_url="https://www.youtube.com/watch?v=bMknfKXIFA8",
            order=1
        )
        Topic.objects.create(
            module=web_mod2,
            title="Global State Management & Routing",
            slug="global-state-routing",
            description="Context API, Redux Toolkit, client-side routing with React Router.",
            youtube_url="https://www.youtube.com/watch?v=094y1Z2wpJg",
            order=2
        )

        self.stdout.write(self.style.SUCCESS("[OK] Full-Stack Web Developer Roadmap created."))

        # 5. Pre-seed some progress for Sarah Miller (demo user)
        first_topics = Topic.objects.filter(module__roadmap=python_roadmap)[:4]
        for topic in first_topics:
            TopicProgress.objects.update_or_create(
                user=demo_user,
                topic=topic,
                defaults={
                    "completed": True,
                    "completed_at": timezone.now()
                }
            )
        UserRoadmap.objects.update_or_create(
            user=demo_user,
            roadmap=python_roadmap,
            defaults={"last_accessed_at": timezone.now()}
        )

        self.stdout.write(self.style.SUCCESS("[OK] Seeding complete! Database is primed and ready."))
