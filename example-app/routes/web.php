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
Route::redirect('/community/new', '/community?compose=1');


Route::view('/contact-us', 'contact')->name('contact');
Route::view('/faq', 'faq')->name('faq');
Route::post('/contact-us', [\App\Http\Controllers\ContactController::class, 'store'])->middleware('throttle:5,1')->name('contact.send');
Route::view('/learn-to-trade', 'learnToTrade');
Route::view('/learn-to-trade/courses', 'courses')->name('course.library');
Route::redirect('/courses', '/learn-to-trade/courses');
Route::get('/learntrading', fn () => view('learntrading', ['courseId' => 'trading-basics', 'course' => config('courses.trading-basics')]))->name('courses');
Route::get('/learntrading/{courseId}', function (string $courseId) {
    $course = config('courses')[$courseId] ?? null;
    abort_unless($course, 404);
    return view('learntrading', compact('courseId', 'course'));
})->name('course.show');

Route::view('/login-register', 'auth', ['register' => false]);
Route::view('/login', 'auth', ['register' => false])->name('login');
Route::view('/register', 'auth', ['register' => true])->name('register');
Route::view('/profile', 'profile')->name('profile');
Route::get('/messages/{member?}', fn (?string $member = null) => view('messages', compact('member')))
    ->whereUuid('member')->name('messages');
Route::view('/profile/settings', 'profile', ['settingsPage' => true])->name('profile.settings');
Route::view('/forgot-password', 'password-recovery', ['reset' => false])->name('password.request');
Route::view('/reset-password', 'password-recovery', ['reset' => true])->name('password.reset');
Route::get('/members/{member}', fn (string $member) => view('member', ['member' => $member]))
    ->whereUuid('member')->name('member');

Route::view('/discover-traders', 'discover-traders')->name('traders');
Route::view('/questions-answers', 'community', ['questionsPage' => true])->name('questions');
Route::view('/mentors', 'mentors')->name('mentors');
Route::view('/guidelines', 'guidelines')->name('guidelines');
Route::redirect('/learning-space', '/learn-to-trade/courses');
Route::redirect('/community-feed', '/community');
Route::redirect('/about-contact', '/about-us');
Route::redirect('/auth', '/login');
Route::redirect('/learning', '/learn-to-trade/courses');
