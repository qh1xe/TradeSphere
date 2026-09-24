<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', function () {
    return view('home');
});

Route::get('/about-us', function () {
    return view('aboutUs'); // resources/views/aboutUs.blade.php
});

Route::get('/community', function () {
    return view('community'); // resources/views/aboutUs.blade.php
});

Route::get('/learn-to-trade', function () {
    return view('learnToTrade'); // resources/views/aboutUs.blade.php
});


