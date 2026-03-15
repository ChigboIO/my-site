---
title: "Building RESTful APIs with Ruby on Rails: A Practical Guide"
description: Learn how to build clean, well-structured RESTful APIs with Ruby on Rails using API mode, serializers, authentication, and versioning best practices.
pubDatetime: 2026-03-15T10:00:00Z
tags:
  - ruby
  - rails
  - api
  - backend
featured: false
draft: false
---

Rails has always been a full-stack framework, but its API mode — introduced back in Rails 5 — makes it one of the fastest ways to build robust backends. Whether you're powering a mobile app or a separate frontend, Rails API mode strips away unnecessary middleware and gives you a lean, focused foundation.

## Table of contents

## Setting up a Rails API project

Start by generating a new API-only application:

```bash
$ rails new my_api --api --database=postgresql
$ cd my_api
```

The `--api` flag configures Rails to skip views, asset pipeline, and browser-specific middleware. Your `ApplicationController` inherits from `ActionController::API` instead of `ActionController::Base`.

## Designing resources

Let's build a simple book catalog API. Start with the model and migration:

```bash
$ rails generate model Book title:string author:string isbn:string published_at:date
$ rails db:migrate
```

Then create a controller with standard CRUD actions:

```ruby
# app/controllers/api/v1/books_controller.rb
module Api
  module V1
    class BooksController < ApplicationController
      def index
        books = Book.all
        render json: books
      end

      def show
        book = Book.find(params[:id])
        render json: book
      end

      def create
        book = Book.new(book_params)

        if book.save
          render json: book, status: :created
        else
          render json: { errors: book.errors }, status: :unprocessable_entity
        end
      end

      def update
        book = Book.find(params[:id])

        if book.update(book_params)
          render json: book
        else
          render json: { errors: book.errors }, status: :unprocessable_entity
        end
      end

      def destroy
        book = Book.find(params[:id])
        book.destroy
        head :no_content
      end

      private

      def book_params
        params.require(:book).permit(:title, :author, :isbn, :published_at)
      end
    end
  end
end
```

## API versioning

Namespace your routes to support versioning from day one:

```ruby
# config/routes.rb
Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :books
    end
  end
end
```

This gives you clean, versioned endpoints like `GET /api/v1/books`.

## JSON serialization with Alba

While `render json:` works for simple cases, a serializer library gives you control over the response shape. Alba is a fast, modern choice:

```ruby
# Gemfile
gem "alba"
```

```ruby
# app/resources/book_resource.rb
class BookResource
  include Alba::Resource

  root_key :book, :books

  attributes :id, :title, :author, :isbn

  attribute :published_at do |book|
    book.published_at&.iso8601
  end
end
```

```ruby
# In the controller
def index
  books = Book.all
  render json: BookResource.new(books).serialize
end
```

## Authentication with JWT

For API authentication, JSON Web Tokens are a common choice. Use the `jwt` gem:

```ruby
# Gemfile
gem "jwt"
gem "bcrypt"
```

```ruby
# app/services/jwt_service.rb
class JwtService
  SECRET = Rails.application.credentials.secret_key_base

  def self.encode(payload, exp: 24.hours.from_now)
    payload[:exp] = exp.to_i
    JWT.encode(payload, SECRET)
  end

  def self.decode(token)
    decoded = JWT.decode(token, SECRET).first
    HashWithIndifferentAccess.new(decoded)
  rescue JWT::DecodeError
    nil
  end
end
```

Then add an authentication concern:

```ruby
# app/controllers/concerns/authenticatable.rb
module Authenticatable
  extend ActiveSupport::Concern

  private

  def authenticate_request!
    token = request.headers["Authorization"]&.split(" ")&.last
    payload = JwtService.decode(token)

    if payload
      @current_user = User.find_by(id: payload[:user_id])
    end

    render json: { error: "Unauthorized" }, status: :unauthorized unless @current_user
  end
end
```

## Error handling

Centralize error handling in your base controller:

```ruby
# app/controllers/application_controller.rb
class ApplicationController < ActionController::API
  include Authenticatable

  rescue_from ActiveRecord::RecordNotFound do |e|
    render json: { error: e.message }, status: :not_found
  end

  rescue_from ActionController::ParameterMissing do |e|
    render json: { error: e.message }, status: :bad_request
  end
end
```

## Rate limiting with Rack::Attack

Protect your API from abuse:

```ruby
# Gemfile
gem "rack-attack"
```

```ruby
# config/initializers/rack_attack.rb
Rack::Attack.throttle("api/requests", limit: 100, period: 1.minute) do |req|
  req.ip if req.path.start_with?("/api/")
end
```

## Testing your API

Rails makes API testing straightforward with integration tests:

```ruby
# test/controllers/api/v1/books_controller_test.rb
class Api::V1::BooksControllerTest < ActionDispatch::IntegrationTest
  test "GET /api/v1/books returns all books" do
    Book.create!(title: "Practical OOP in Ruby", author: "Sandi Metz", isbn: "123")

    get api_v1_books_url
    assert_response :success

    json = JSON.parse(response.body)
    assert_equal 1, json["books"].length
  end

  test "POST /api/v1/books creates a book" do
    post api_v1_books_url, params: { book: { title: "Metaprogramming Ruby", author: "Paolo Perrotta", isbn: "456" } }
    assert_response :created
  end
end
```

## Conclusion

Ruby on Rails provides everything you need to build production-grade APIs with minimal setup. API mode, strong conventions, and the rich gem ecosystem let you go from idea to deployed API quickly, while built-in testing and middleware like Rack::Attack keep things robust and secure.
