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

Route::get('/home', function () {
    return view('home');
});

Route::get('/about-us', function () {
    return view('aboutUs'); // resources/views/aboutUs.blade.php
});

Route::get('/community', function () {
    return view('community'); // resources/views/aboutUs.blade.php
});


Route::view('/learn-to-trade', 'learnToTrade');
Route::view('/learntrading', 'learntrading')->name('courses');

Route::view('/login-register', 'auth', ['register' => false]);
Route::view('/login', 'auth', ['register' => false])->name('login');
Route::view('/register', 'auth', ['register' => true])->name('register');
Route::view('/profile', 'profile')->name('profile');
