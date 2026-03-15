---
title: "Ruby on Rails in 2026: Why It's Still a Top Choice for Web Development"
description: Rails continues to evolve and thrive. We explore what makes Ruby on Rails relevant in 2026, from Hotwire to Solid Queue, and why developers keep choosing it.
pubDatetime: 2026-03-15T08:00:00Z
tags:
  - ruby
  - rails
  - web-development
  - backend
featured: true
draft: false
---

Ruby on Rails turned 20 in 2024, and far from slowing down, the framework has entered one of its most exciting eras. With Rails 8 and a renewed focus on simplicity, the "one-person framework" philosophy is stronger than ever.

## Table of contents

## The Rails 8 era

Rails 8 shipped with a clear message: you don't need a sprawling microservices architecture to build great software. The introduction of built-in authentication, Solid Queue, Solid Cache, and Solid Cable means you can deploy a full-featured application with fewer external dependencies than ever before.

```ruby
# Built-in authentication generator in Rails 8
$ rails generate authentication
```

This single command scaffolds a complete session-based authentication system — no Devise or third-party gem required.

## Hotwire: the frontend answer

One of the biggest criticisms of Rails was always its frontend story. Hotwire — comprising Turbo and Stimulus — changed that narrative entirely. Instead of shipping megabytes of JavaScript to the browser, Hotwire sends HTML over the wire and uses minimal JS to handle interactivity.

```ruby
# Broadcasting real-time updates with Turbo Streams
class Message < ApplicationRecord
  after_create_commit -> { broadcast_append_to "messages" }
end
```

```erb
<!-- Receiving updates in the view -->
<%= turbo_stream_from "messages" %>

<div id="messages">
  <%= render @messages %>
</div>
```

This pattern delivers real-time features without writing a single line of custom JavaScript.

## Solid Queue replaces Sidekiq for many use cases

Before Rails 8, background jobs almost always meant Redis + Sidekiq. Solid Queue changes that by using your existing relational database as the job backend:

```ruby
# config/environments/production.rb
config.active_job.queue_adapter = :solid_queue
```

For most applications, this eliminates an entire infrastructure dependency. You get reliable background processing, recurring jobs, and concurrency controls — all backed by PostgreSQL or SQLite.

## Kamal: deployment without the complexity

Rails 8 also embraces Kamal 2 for deployment. Kamal lets you deploy containerized Rails apps to any VPS with zero downtime, no Kubernetes required:

```yaml
# config/deploy.yml
service: myapp
image: myuser/myapp

servers:
  web:
    hosts:
      - 192.168.1.1
    options:
      memory: 512m
```

```bash
$ kamal setup   # First deploy
$ kamal deploy  # Subsequent deploys
```

## SQLite in production

The Rails community once scoffed at SQLite in production. With the `litestack` gem and improvements to `solid_*` libraries, SQLite has become a legitimate choice for small-to-medium applications. Combined with Kamal and a single VPS, you can run a production app for under $10/month.

## When to choose Rails in 2026

Rails is an excellent choice when:

- **You're a small team** — Rails' convention-over-configuration approach means less decision fatigue
- **You want rapid prototyping** — Scaffolding, migrations, and generators get you to MVP fast
- **You need real-time features** — Hotwire and Action Cable handle WebSockets elegantly
- **You want to minimize infrastructure** — Solid Queue, Solid Cache, and SQLite reduce external dependencies

## Conclusion

Ruby on Rails in 2026 isn't just surviving — it's thriving with a clear vision. The framework has leaned into simplicity, reduced dependencies, and empowered solo developers and small teams to build ambitious applications. If you haven't looked at Rails recently, now is the time.
