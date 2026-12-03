<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $pageTitle }} | TradeSphere</title>
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('contact.css') }}">
    <link rel="stylesheet" href="{{ asset('terminal.css') }}">
    @if($showCoursePlayerStyles ?? false)
      <link rel="stylesheet" href="{{ asset('learning.css') }}">
    @endif
    @vite('resources/js/app.js')
    @include('partials.theme')
</head>
<body class="terminal-page terminal-info">
@include('partials.terminal-nav')
<div class="terminal-info-layout">
  <aside class="terminal-info-sidebar">
    <nav aria-label="Workspaces">
      @include('partials.terminal-links')
    </nav>
  </aside>
