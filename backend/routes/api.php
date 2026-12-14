<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DataController;
use App\Http\Controllers\Api\DomainController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\ModuleController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\SectionController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\TenantController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // ---------- Public (unauthenticated) ----------
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/tenants/register', [TenantController::class, 'register'])->middleware('throttle:5,1');

    Route::get('/public/site', [PublicController::class, 'site']);
    Route::get('/public/page/{slug}', [PublicController::class, 'page'])->where('slug', '.*');
    Route::get('/public/menus', [PublicController::class, 'menus']);
    Route::get('/public/sitemap.xml', [PublicController::class, 'sitemap']);
    Route::post('/public/volunteer-signup', [PublicController::class, 'volunteerSignup'])->middleware('throttle:10,1');
    Route::post('/public/donation-request', [PublicController::class, 'donationRequest'])->middleware('throttle:10,1');
    Route::get('/public/templates', [TenantController::class, 'templates']);

    // ---------- Authenticated ----------
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);

        // Tenant-scoped admin area
        Route::middleware('tenant')->prefix('admin')->group(function () {
            Route::get('/dashboard', [DashboardController::class, 'stats']);
            Route::get('/tenant', [TenantController::class, 'current']);
            Route::put('/tenant', [TenantController::class, 'updateCurrent']);
            Route::post('/tenant/template', [TenantController::class, 'applyTemplateToCurrent']);
            Route::get('/tenant/domains', [DomainController::class, 'index']);
            Route::post('/tenant/domains', [DomainController::class, 'store']);
            Route::put('/tenant/domains/{domain}', [DomainController::class, 'update']);
            Route::delete('/tenant/domains/{domain}', [DomainController::class, 'destroy']);

            Route::get('/settings', [SettingsController::class, 'show']);
            Route::get('/settings/{group}', [SettingsController::class, 'show']);
            Route::put('/settings/{group}', [SettingsController::class, 'update']);

            Route::get('/modules', [ModuleController::class, 'index']);
            Route::put('/modules', [ModuleController::class, 'update']);

            Route::apiResource('pages', PageController::class)->except(['show']);
            Route::get('/pages/{page}', [PageController::class, 'show']);
            Route::get('/pages/{page}/revisions', [PageController::class, 'revisions']);
            Route::post('/pages/{page}/revisions/{revision}/restore', [PageController::class, 'restoreRevision']);
            Route::get('/pages/{page}/sections', [SectionController::class, 'index']);
            Route::post('/pages/{page}/sections', [SectionController::class, 'store']);
            Route::post('/pages/{page}/sections/reorder', [SectionController::class, 'reorder']);
            Route::put('/pages/{page}/sections/{section}', [SectionController::class, 'update']);
            Route::delete('/pages/{page}/sections/{section}', [SectionController::class, 'destroy']);

            Route::apiResource('menus', MenuController::class)->only(['index', 'store', 'update', 'destroy']);
            Route::post('/menus/{menu}/items', [MenuController::class, 'storeItem']);
            Route::put('/menus/{menu}/items/{item}', [MenuController::class, 'updateItem']);
            Route::delete('/menus/{menu}/items/{item}', [MenuController::class, 'destroyItem']);

            Route::apiResource('media', MediaController::class)->only(['index', 'store', 'destroy']);
            Route::get('/media-folders', [MediaController::class, 'folders']);

            Route::apiResource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);

            // Generic module data (blogs, campaigns, volunteers, donations, events, team)
            Route::get('/data/{resource}', [DataController::class, 'index']);
            Route::post('/data/{resource}', [DataController::class, 'store']);
            Route::put('/data/{resource}/{id}', [DataController::class, 'update']);
            Route::delete('/data/{resource}/{id}', [DataController::class, 'destroy']);
        });

        // ---------- Super admin ----------
        Route::middleware('auth:sanctum')->prefix('super')->group(function () {
            Route::get('/stats', [DashboardController::class, 'platformStats']);
            Route::apiResource('tenants', TenantController::class)->only(['index', 'store', 'show', 'update', 'destroy']);
            Route::put('/tenants/{tenant}/status', [TenantController::class, 'updateStatus']);
            Route::post('/tenants/{tenant}/publish', [TenantController::class, 'publish']);
            Route::get('/templates', [TenantController::class, 'templates']);
        });
    });
});
