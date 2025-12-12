<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept, Authorization');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];
$request_uri = $_SERVER['REQUEST_URI'];
$path_parts = explode('/', trim(parse_url($request_uri, PHP_URL_PATH), '/'));

// Determine the action based on URL path
$action = isset($path_parts[2]) ? $path_parts[2] : 'login';

switch($action) {
    case 'login':
        handleLogin($db, $method);
        break;
    case 'logout':
        handleLogout($db, $method);
        break;
    case 'verify':
        handleVerify($db, $method);
        break;
    case 'register':
        handleRegister($db, $method);
        break;
    default:
        handleLogin($db, $method);
        break;
}

function handleLogin($db, $method) {
    if ($method !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        return;
    }

    try {
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['username']) || !isset($data['password'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Username and password are required']);
            return;
        }

        $username = $data['username'];
        $password = $data['password'];

        // For demo purposes, we'll use simple password check
        // In production, use proper password hashing with password_hash() and password_verify()
        if ($username === 'admin' && $password === 'admin123') {
            // Update last login time (if using database)
            try {
                $query = "UPDATE users SET last_login = NOW() WHERE username = :username";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':username', $username);
                $stmt->execute();
            } catch (Exception $e) {
                // If users table doesn't exist, continue without error
            }

            // Generate a simple session token (in production, use JWT or proper session management)
            $token = base64_encode($username . ':' . time());
            
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'message' => 'Login successful',
                'data' => [
                    'id' => '1',
                    'username' => $username,
                    'role' => 'admin',
                    'token' => $token
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Invalid username or password']);
        }
    } catch (Exception $exception) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Internal server error']);
    }
}

function handleLogout($db, $method) {
    if ($method !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        return;
    }

    try {
        // In a real application, you would invalidate the session/token here
        http_response_code(200);
        echo json_encode([
            'status' => 'success',
            'message' => 'Logout successful'
        ]);
    } catch (Exception $exception) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Internal server error']);
    }
}

function handleVerify($db, $method) {
    if ($method !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        return;
    }

    try {
        $headers = getallheaders();
        $token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : '';
        
        if (empty($token)) {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Token required']);
            return;
        }

        // Simple token verification (in production, use proper JWT verification)
        $decoded = base64_decode($token);
        $parts = explode(':', $decoded);
        
        if (count($parts) === 2 && $parts[0] === 'admin') {
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'data' => [
                    'id' => '1',
                    'username' => 'admin',
                    'role' => 'admin'
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Invalid token']);
        }
    } catch (Exception $exception) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Internal server error']);
    }
}

function handleRegister($db, $method) {
    if ($method !== 'POST') {
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        return;
    }

    try {
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['username']) || !isset($data['password'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Username and password are required']);
            return;
        }

        $username = $data['username'];
        $password = $data['password'];
        $role = isset($data['role']) ? $data['role'] : 'user';

        // Check if username already exists
        $query = "SELECT id FROM users WHERE username = :username";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':username', $username);
        $stmt->execute();
        
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(['status' => 'error', 'message' => 'Username already exists']);
            return;
        }

        // Hash password
        $password_hash = password_hash($password, PASSWORD_DEFAULT);

        // Insert new user
        $query = "INSERT INTO users (username, password_hash, role) VALUES (:username, :password_hash, :role)";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':username', $username);
        $stmt->bindParam(':password_hash', $password_hash);
        $stmt->bindParam(':role', $role);
        $stmt->execute();

        http_response_code(201);
        echo json_encode([
            'status' => 'success',
            'message' => 'User registered successfully',
            'data' => [
                'id' => $db->lastInsertId(),
                'username' => $username,
                'role' => $role
            ]
        ]);
    } catch (PDOException $exception) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $exception->getMessage()]);
    }
}
?>