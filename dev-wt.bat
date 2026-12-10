@echo off
TITLE DigiLH Project - Windows Terminal

SET "PROFILE=Git Bash"

REM 1. Cari lokasi Bash
SET "BASH_EXE="
IF EXIST "%ProgramFiles%\Git\bin\bash.exe" (
    SET "BASH_EXE=%ProgramFiles%\Git\bin\bash.exe"
) ELSE IF EXIST "%ProgramFiles(x86)%\Git\bin\bash.exe" (
    SET "BASH_EXE=%ProgramFiles(x86)%\Git\bin\bash.exe"
) ELSE (
    FOR %%X in (bash.exe) do (SET "BASH_EXE=%%~$PATH:X")
)
IF NOT DEFINED BASH_EXE SET "BASH_EXE=bash"

REM 2. Buat file script bantuan dengan PATH ABSOLUT, prompt, dan history
(
  echo [[ -f ~/.bashrc ]] ^&^& . ~/.bashrc
  echo history -s "bun run dev"
  echo trap '' INT
  echo cd "%~dp0digilh-api"
  echo bun run dev
) > "%temp%\digilh-api.sh"

(
  echo [[ -f ~/.bashrc ]] ^&^& . ~/.bashrc
  echo history -s "bun run dev"
  echo trap '' INT
  echo cd "%~dp0digilh-web"
  echo bun run dev
) > "%temp%\digilh-web.sh"

(
  echo [[ -f ~/.bashrc ]] ^&^& . ~/.bashrc
  echo history -s "./caddy.exe run"
  echo trap '' INT
  echo cd "%~dp0digilh-infra"
  echo ./caddy.exe run
) > "%temp%\digilh-infra.sh"

REM 3. Jalankan WT (Full Screen + 2 Atas, 1 Bawah)
REM Ke -H (Caddy) dulu supaya dia jadi full width di bawah, baru naik lagi untuk split atas.
wt -f nt -p "%PROFILE%" --title "DigiLH API" -d "%~dp0digilh-api" "%BASH_EXE%" --init-file "%temp%\digilh-api.sh" ; ^
sp -H -p "%PROFILE%" --title "DigiLH Caddy" -d "%~dp0digilh-infra" "%BASH_EXE%" --init-file "%temp%\digilh-infra.sh" ; ^
mf up ; ^
sp -V -p "%PROFILE%" --title "DigiLH Web" -d "%~dp0digilh-web" "%BASH_EXE%" --init-file "%temp%\digilh-web.sh"
