
namespace AccessRequest.Api.Services;

public class ServiceResult<T>
{
    public bool Success { get; private set; }

    public int StatusCode { get; private set; }

    public string Message { get; private set; } = string.Empty;

    public T? Data { get; private set; }

    public static ServiceResult<T> Ok(
        T data,
        string message = "Success.")
    {
        return new ServiceResult<T>
        {
            Success = true,
            StatusCode = 200,
            Message = message,
            Data = data
        };
    }

    public static ServiceResult<T> Created(T data)
    {
        return new ServiceResult<T>
        {
            Success = true,
            StatusCode = 201,
            Message = "Request created successfully.",
            Data = data
        };
    }

    public static ServiceResult<T> Fail(
        int statusCode,
        string message)
    {
        return new ServiceResult<T>
        {
            Success = false,
            StatusCode = statusCode,
            Message = message
        };
    }
}
