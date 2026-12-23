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
    @if(request()->routeIs('faq'))
      <link rel="stylesheet" href="{{ asset('faq.css') }}">
      <script defer nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}" src="{{ asset('faq.js') }}"></script>
    @endif
</head>
<body class="terminal-page terminal-info">
@include('partials.terminal-nav')
<div class="terminal-info-layout">
  @include('partials.terminal-sidebar')
