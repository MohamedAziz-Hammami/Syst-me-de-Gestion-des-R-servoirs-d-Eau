@echo off
chcp 65001 >nul
cls
echo.
echo ============================================================
echo     INSTALLATION DES DEPENDANCES BACKEND
echo ============================================================
echo.

cd /d "%~dp0"

echo [ETAPE 1/3] Verification de Python...
python --version
if errorlevel 1 (
    echo ERREUR: Python n'est pas installe ou pas dans le PATH
    pause
    exit /b 1
)

echo.
echo [ETAPE 2/3] Creation/Activation de l'environnement virtuel...
if not exist venv (
    echo       Creation de l'environnement virtuel...
    python -m venv venv
    if errorlevel 1 (
        echo ERREUR: Impossible de creer l'environnement virtuel
        pause
        exit /b 1
    )
    echo       Environnement virtuel cree avec succes.
) else (
    echo       Environnement virtuel existe deja.
)

echo       Activation de l'environnement virtuel...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERREUR: Impossible d'activer l'environnement virtuel
    pause
    exit /b 1
)

echo.
echo [ETAPE 3/4] Correction du probleme bcrypt...
echo       Desinstallation de passlib (ancienne methode)...
python -m pip uninstall passlib -y >nul 2>&1

echo       Installation de bcrypt directement...
python -m pip install bcrypt==4.1.2 --quiet

echo.
echo [ETAPE 4/4] Installation des dependances...
python -m pip install --upgrade pip --quiet
echo       Mise a jour de pip... OK

echo       Installation des packages (cela peut prendre quelques minutes)...
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo.
    echo ERREUR: L'installation des dependances a echoue
    pause
    exit /b 1
)

echo.
echo ============================================================
echo     INSTALLATION TERMINEE AVEC SUCCES!
echo ============================================================
echo.
echo Les dependances ont ete installees dans l'environnement virtuel.
echo.
echo Pour demarrer le serveur backend:
echo   1. Activez l'environnement virtuel: venv\Scripts\activate.bat
echo   2. Lancez: python -m uvicorn main:app --reload --port 8000
echo.
echo Ou utilisez le script DEMARRER.bat a la racine du projet.
echo.
pause

